import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authConfig } from '@/lib/auth/config'
import prisma from '@/lib/prisma/client'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ checkId: string }> }
) {
  try {
    const session = await getServerSession(authConfig)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { checkId } = await params

    // Get compliance check with all related data
    const complianceCheck = await prisma.complianceCheck.findUnique({
      where: {
        id: checkId,
        userId: session.user.id, // Ensure user owns this check
      },
      include: {
        drawings: true,
        complianceIssues: {
          orderBy: [
            { severity: 'asc' },
            { category: 'asc' },
          ],
        },
      },
    })

    if (!complianceCheck) {
      return NextResponse.json(
        { error: 'Compliance check not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(complianceCheck)
  } catch (error) {
    console.error('Get compliance check error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch compliance check' },
      { status: 500 }
    )
  }
}
