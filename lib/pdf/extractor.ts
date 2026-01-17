import pdf from 'pdf-parse'
import { createWorker } from 'tesseract.js'

/**
 * Extract text from PDF file
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdf(buffer)
    return data.text
  } catch (error) {
    console.error('PDF extraction error:', error)
    throw new Error('Failed to extract text from PDF')
  }
}

/**
 * Extract text from image using OCR (Tesseract.js)
 */
export async function extractTextFromImage(buffer: Buffer): Promise<string> {
  const worker = await createWorker('eng')

  try {
    const { data } = await worker.recognize(buffer)
    await worker.terminate()
    return data.text
  } catch (error) {
    console.error('OCR extraction error:', error)
    await worker.terminate()
    throw new Error('Failed to extract text from image')
  }
}

/**
 * Extract text from file based on file type
 */
export async function extractTextFromFile(
  buffer: Buffer,
  fileType: string
): Promise<string> {
  if (fileType === 'application/pdf') {
    return extractTextFromPDF(buffer)
  } else if (fileType.startsWith('image/')) {
    return extractTextFromImage(buffer)
  } else {
    throw new Error(`Unsupported file type: ${fileType}`)
  }
}

/**
 * Determine drawing type from filename or content
 */
export function determineDrawingType(
  fileName: string,
  extractedText: string
): 'architectural' | 'electrical' | 'mechanical' {
  const lowerFileName = fileName.toLowerCase()
  const lowerText = extractedText.toLowerCase()

  // Check filename first
  if (
    lowerFileName.includes('arch') ||
    lowerFileName.includes('floor') ||
    lowerFileName.includes('elevation')
  ) {
    return 'architectural'
  }

  if (
    lowerFileName.includes('elec') ||
    lowerFileName.includes('power') ||
    lowerFileName.includes('lighting')
  ) {
    return 'electrical'
  }

  if (
    lowerFileName.includes('mech') ||
    lowerFileName.includes('hvac') ||
    lowerFileName.includes('plumb')
  ) {
    return 'mechanical'
  }

  // Check content
  const archKeywords = ['floor plan', 'elevation', 'section', 'wall assembly', 'roof']
  const elecKeywords = ['circuit', 'panel', 'voltage', 'amp', 'lighting', 'receptacle']
  const mechKeywords = ['hvac', 'duct', 'ahu', 'rtu', 'boiler', 'chiller', 'ventilation']

  const archScore = archKeywords.filter(k => lowerText.includes(k)).length
  const elecScore = elecKeywords.filter(k => lowerText.includes(k)).length
  const mechScore = mechKeywords.filter(k => lowerText.includes(k)).length

  if (archScore >= elecScore && archScore >= mechScore) return 'architectural'
  if (elecScore >= mechScore) return 'electrical'
  return 'mechanical'
}
