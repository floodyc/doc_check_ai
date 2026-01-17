/**
 * NECB 2020 Compliance Rules
 * National Energy Code of Canada for Buildings 2020
 */

export interface ComplianceRule {
  code: string
  category: string
  title: string
  description: string
  checkFunction: (extractedText: string) => ComplianceCheckResult
}

export interface ComplianceCheckResult {
  passed: boolean
  severity: 'critical' | 'major' | 'minor' | 'warning'
  findings: string[]
  recommendations: string[]
}

/**
 * NECB 2020 Compliance Rules Database
 */
export const NECB2020_RULES: ComplianceRule[] = [
  // BUILDING ENVELOPE RULES
  {
    code: 'NECB-3.2.1',
    category: 'envelope',
    title: 'Thermal Insulation Requirements',
    description: 'Building envelope must meet minimum thermal resistance values (RSI)',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      // Check for RSI values in text
      const rsiPattern = /RSI[- ]?(\d+\.?\d*)/gi
      const matches = text.match(rsiPattern)

      if (!matches || matches.length === 0) {
        passed = false
        findings.push('No RSI (thermal resistance) values found in drawings')
        recommendations.push('Specify RSI values for walls, roof, and foundation assemblies')
        recommendations.push('Minimum RSI requirements: Walls 3.52, Roof 5.46, Foundation 2.11 (Climate Zone 6)')
      }

      return {
        passed,
        severity: passed ? 'warning' : 'major',
        findings,
        recommendations,
      }
    },
  },
  {
    code: 'NECB-3.2.2',
    category: 'envelope',
    title: 'Air Barrier System',
    description: 'Continuous air barrier system required throughout building envelope',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      const airBarrierKeywords = ['air barrier', 'air tight', 'vapor barrier', 'membrane']

      const hasAirBarrier = airBarrierKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      let passed = hasAirBarrier

      if (!hasAirBarrier) {
        findings.push('No air barrier system specifications found')
        recommendations.push('Specify continuous air barrier system throughout building envelope')
        recommendations.push('Include air barrier details at penetrations and transitions')
      }

      return {
        passed,
        severity: 'critical',
        findings,
        recommendations,
      }
    },
  },
  {
    code: 'NECB-3.2.4',
    category: 'envelope',
    title: 'Window and Door Performance',
    description: 'Fenestration must meet minimum thermal performance requirements',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      // Check for U-value specifications for windows/doors
      const uValuePattern = /U[- ]?value[:\s]+(\d+\.?\d*)/gi
      const matches = text.match(uValuePattern)

      if (!matches || matches.length === 0) {
        passed = false
        findings.push('No U-values specified for windows or doors')
        recommendations.push('Specify U-values for all fenestration products')
        recommendations.push('Maximum U-value: 1.80 W/m²·K for vertical fenestration (Climate Zone 6)')
      }

      // Check for SHGC (Solar Heat Gain Coefficient)
      if (!text.toLowerCase().includes('shgc') && !text.toLowerCase().includes('solar heat gain')) {
        findings.push('No SHGC (Solar Heat Gain Coefficient) values found')
        recommendations.push('Specify SHGC values for all glazing assemblies')
      }

      return {
        passed,
        severity: passed ? 'warning' : 'major',
        findings,
        recommendations,
      }
    },
  },

  // HVAC SYSTEM RULES
  {
    code: 'NECB-5.2.1',
    category: 'hvac',
    title: 'HVAC System Efficiency',
    description: 'HVAC equipment must meet minimum efficiency requirements',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const efficiencyKeywords = ['cop', 'eer', 'afue', 'efficiency', 'seer']
      const hasEfficiencySpec = efficiencyKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      if (!hasEfficiencySpec) {
        passed = false
        findings.push('No HVAC equipment efficiency specifications found')
        recommendations.push('Specify COP, EER, or AFUE ratings for all HVAC equipment')
        recommendations.push('Minimum requirements: Heat pumps COP 2.9, Furnaces AFUE 90%')
      }

      return {
        passed,
        severity: 'major',
        findings,
        recommendations,
      }
    },
  },
  {
    code: 'NECB-5.2.3',
    category: 'hvac',
    title: 'Ventilation Requirements',
    description: 'Adequate ventilation rates must be provided per occupancy type',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const ventilationKeywords = ['ventilation', 'fresh air', 'cfm', 'l/s', 'air changes']
      const hasVentilation = ventilationKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      if (!hasVentilation) {
        passed = false
        findings.push('No ventilation rates or specifications found')
        recommendations.push('Specify minimum outdoor air ventilation rates')
        recommendations.push('Follow ASHRAE 62.1 ventilation standards as referenced in NECB')
      }

      return {
        passed,
        severity: 'critical',
        findings,
        recommendations,
      }
    },
  },
  {
    code: 'NECB-5.2.11',
    category: 'hvac',
    title: 'Heat Recovery',
    description: 'Heat recovery systems required for buildings with exhaust rates over 1000 L/s',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const heatRecoveryKeywords = ['heat recovery', 'hrv', 'erv', 'energy recovery']
      const hasHeatRecovery = heatRecoveryKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      // Check for high exhaust rates
      const exhaustPattern = /exhaust[:\s]+(\d+)/gi
      const exhaustMatches = text.match(exhaustPattern)

      if (exhaustMatches && !hasHeatRecovery) {
        findings.push('High exhaust rates detected but no heat recovery system specified')
        recommendations.push('Install heat recovery ventilator (HRV) or energy recovery ventilator (ERV)')
        recommendations.push('Minimum 50% sensible heat recovery effectiveness required')
      }

      return {
        passed,
        severity: 'major',
        findings,
        recommendations,
      }
    },
  },

  // LIGHTING SYSTEM RULES
  {
    code: 'NECB-4.2.1',
    category: 'lighting',
    title: 'Lighting Power Density',
    description: 'Interior lighting power density must not exceed maximum values',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const lpdPattern = /lpd[:\s]+(\d+\.?\d*)/gi
      const matches = text.match(lpdPattern)

      if (!matches || matches.length === 0) {
        passed = false
        findings.push('No Lighting Power Density (LPD) calculations found')
        recommendations.push('Calculate and specify LPD for all spaces')
        recommendations.push('Maximum LPD: Office 10.0 W/m², Retail 14.0 W/m², Warehouse 8.0 W/m²')
      }

      return {
        passed,
        severity: 'major',
        findings,
        recommendations,
      }
    },
  },
  {
    code: 'NECB-4.2.2',
    category: 'lighting',
    title: 'Lighting Controls',
    description: 'Automatic lighting controls required for occupancy and daylight',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const controlKeywords = ['occupancy sensor', 'daylight control', 'motion sensor', 'dimming']
      const hasControls = controlKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      if (!hasControls) {
        passed = false
        findings.push('No automatic lighting control systems specified')
        recommendations.push('Install occupancy sensors in enclosed spaces')
        recommendations.push('Install daylight controls in spaces with windows')
        recommendations.push('Automatic shutoff required within 30 minutes of occupant departure')
      }

      return {
        passed,
        severity: 'critical',
        findings,
        recommendations,
      }
    },
  },

  // SERVICE WATER HEATING
  {
    code: 'NECB-4.3.1',
    category: 'plumbing',
    title: 'Service Water Heating Efficiency',
    description: 'Water heating equipment must meet minimum efficiency requirements',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const waterHeaterKeywords = ['water heater', 'hot water', 'dhw', 'domestic hot water']
      const hasWaterHeating = waterHeaterKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      if (hasWaterHeating) {
        const efficiencyPattern = /ef[:\s]+(\d+\.?\d*)/gi
        const matches = text.match(efficiencyPattern)

        if (!matches || matches.length === 0) {
          passed = false
          findings.push('Water heating equipment efficiency not specified')
          recommendations.push('Specify Energy Factor (EF) or Thermal Efficiency for water heaters')
          recommendations.push('Minimum requirements: Gas storage 67% TE, Electric storage 0.95 EF')
        }
      }

      return {
        passed,
        severity: hasWaterHeating ? 'major' : 'minor',
        findings,
        recommendations,
      }
    },
  },

  // RENEWABLE ENERGY
  {
    code: 'NECB-8.2',
    category: 'renewable',
    title: 'On-Site Renewable Energy',
    description: 'Consideration for on-site renewable energy systems',
    checkFunction: (text: string) => {
      const findings: string[] = []
      const recommendations: string[] = []
      let passed = true

      const renewableKeywords = ['solar', 'photovoltaic', 'pv panel', 'wind turbine', 'geothermal']
      const hasRenewable = renewableKeywords.some(keyword =>
        text.toLowerCase().includes(keyword)
      )

      if (!hasRenewable) {
        findings.push('No on-site renewable energy systems found')
        recommendations.push('Consider solar photovoltaic panels for roof or facade')
        recommendations.push('Consider ground-source heat pump systems')
        recommendations.push('Renewable energy can significantly reduce building energy consumption')
      }

      return {
        passed,
        severity: 'warning',
        findings,
        recommendations,
      }
    },
  },
]

/**
 * Run all compliance checks on extracted text
 */
export function runComplianceChecks(extractedText: string): {
  overallCompliance: boolean
  complianceScore: number
  issues: Array<{
    code: string
    category: string
    severity: string
    title: string
    description: string
    findings: string[]
    recommendations: string[]
  }>
} {
  const issues: Array<{
    code: string
    category: string
    severity: string
    title: string
    description: string
    findings: string[]
    recommendations: string[]
  }> = []

  let passedChecks = 0
  let totalChecks = NECB2020_RULES.length

  // Run each compliance rule
  for (const rule of NECB2020_RULES) {
    const result = rule.checkFunction(extractedText)

    if (result.passed) {
      passedChecks++
    }

    // Only add to issues if there are findings
    if (result.findings.length > 0) {
      issues.push({
        code: rule.code,
        category: rule.category,
        severity: result.severity,
        title: rule.title,
        description: rule.description,
        findings: result.findings,
        recommendations: result.recommendations,
      })
    }
  }

  const complianceScore = (passedChecks / totalChecks) * 100
  const overallCompliance = complianceScore >= 80 // 80% threshold

  return {
    overallCompliance,
    complianceScore,
    issues,
  }
}
