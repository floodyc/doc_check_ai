import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authConfig } from '@/lib/auth/config'
import prisma from '@/lib/prisma/client'
import { extractTextFromFile, determineDrawingType } from '@/lib/pdf/extractor'
import { runComplianceChecks } from '@/lib/necb2020/compliance-rules'
import { CREDITS_PER_CHECK } from '@/lib/stripe/config'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authConfig)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user and check credits
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { credits: true },
    })

    if (!user || user.credits < CREDITS_PER_CHECK) {
      return NextResponse.json(
        { error: 'Insufficient credits', requiredCredits: CREDITS_PER_CHECK },
        { status: 402 }
      )
    }

    // Parse form data
    const formData = await req.formData()
    const files = formData.getAll('files') as File[]

    if (files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Create compliance check record
    const complianceCheck = await prisma.complianceCheck.create({
      data: {
        userId: session.user.id,
        status: 'processing',
        creditsUsed: CREDITS_PER_CHECK,
      },
    })

    // Deduct credits and create transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: session.user.id },
        data: {
          credits: {
            decrement: CREDITS_PER_CHECK,
          },
        },
      }),
      prisma.creditTransaction.create({
        data: {
          userId: session.user.id,
          amount: -CREDITS_PER_CHECK,
          type: 'usage',
          description: `Compliance check #${complianceCheck.id}`,
        },
      }),
    ])

    // Process files asynchronously
    processFilesAsync(complianceCheck.id, files)

    return NextResponse.json({
      checkId: complianceCheck.id,
      status: 'processing',
      message: 'Compliance check started',
    })
  } catch (error) {
    console.error('Compliance check error:', error)
    return NextResponse.json(
      { error: 'Failed to start compliance check' },
      { status: 500 }
    )
  }
}

// Process files asynchronously
async function processFilesAsync(checkId: string, files: File[]) {
  try {
    let allExtractedText = ''
    const drawings: Array<{
      fileName: string
      fileUrl: string
      fileType: string
      drawingType: string
      extractedText: string
    }> = []

    // Process each file
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer())

      try {
        // Extract text from file
        const extractedText = await extractTextFromFile(buffer, file.type)
        const drawingType = determineDrawingType(file.name, extractedText)

        // For now, we'll use a placeholder for file URL
        // In production, upload to S3 or Vercel Blob
        const fileUrl = `/uploads/${checkId}/${file.name}`

        drawings.push({
          fileName: file.name,
          fileUrl,
          fileType: file.type,
          drawingType,
          extractedText,
        })

        allExtractedText += `\n\n--- ${file.name} ---\n${extractedText}`
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error)
        // Continue with other files
      }
    }

    // Save drawings to database
    await prisma.drawing.createMany({
      data: drawings.map(d => ({
        complianceCheckId: checkId,
        fileName: d.fileName,
        fileUrl: d.fileUrl,
        fileType: d.fileType,
        drawingType: d.drawingType,
        extractedText: d.extractedText,
        processingStatus: 'completed',
      })),
    })

    // Run compliance checks
    const complianceResults = runComplianceChecks(allExtractedText)

    // Save compliance issues
    if (complianceResults.issues.length > 0) {
      await prisma.complianceIssue.createMany({
        data: complianceResults.issues.map(issue => {
          // Find the drawing where this issue was detected
          const drawing = drawings.find(d =>
            d.drawingType === issue.category.toLowerCase() ||
            d.extractedText.toLowerCase().includes(issue.title.toLowerCase())
          )

          return {
            complianceCheckId: checkId,
            drawingId: drawing ? undefined : undefined, // Will be set if we can match
            code: issue.code,
            severity: issue.severity,
            category: issue.category,
            title: issue.title,
            description: issue.description,
            recommendation: issue.recommendations.join('\n'),
          }
        }),
      })
    }

    // Generate summary
    const summary = generateSummary(complianceResults)

    // Update compliance check with results
    await prisma.complianceCheck.update({
      where: { id: checkId },
      data: {
        status: 'completed',
        overallCompliance: complianceResults.overallCompliance,
        complianceScore: complianceResults.complianceScore,
        summary,
        completedAt: new Date(),
      },
    })
  } catch (error) {
    console.error('File processing error:', error)

    // Mark check as failed
    await prisma.complianceCheck.update({
      where: { id: checkId },
      data: {
        status: 'failed',
        summary: 'Failed to process files and run compliance checks',
        completedAt: new Date(),
      },
    })
  }
}

function generateSummary(results: {
  overallCompliance: boolean
  complianceScore: number
  issues: any[]
}): string {
  const criticalIssues = results.issues.filter(i => i.severity === 'critical').length
  const majorIssues = results.issues.filter(i => i.severity === 'major').length
  const minorIssues = results.issues.filter(i => i.severity === 'minor').length

  let summary = `Compliance Score: ${results.complianceScore.toFixed(1)}%\n\n`
  summary += `Overall Status: ${results.overallCompliance ? 'COMPLIANT' : 'NON-COMPLIANT'}\n\n`
  summary += `Issues Found:\n`
  summary += `- Critical: ${criticalIssues}\n`
  summary += `- Major: ${majorIssues}\n`
  summary += `- Minor: ${minorIssues}\n\n`

  if (results.overallCompliance) {
    summary += 'The building design meets NECB 2020 requirements. Review minor issues for optimization.'
  } else {
    summary += 'The building design does not meet NECB 2020 requirements. Address critical and major issues immediately.'
  }

  return summary
}
