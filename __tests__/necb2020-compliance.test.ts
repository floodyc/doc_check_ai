import { runComplianceChecks, NECB2020_RULES } from '@/lib/necb2020/compliance-rules'

describe('NECB 2020 Compliance Checks', () => {
  describe('runComplianceChecks', () => {
    it('should return compliance results with score and issues', () => {
      const sampleText = 'Building specifications for NECB 2020 compliance'
      const results = runComplianceChecks(sampleText)

      expect(results).toHaveProperty('overallCompliance')
      expect(results).toHaveProperty('complianceScore')
      expect(results).toHaveProperty('issues')
      expect(Array.isArray(results.issues)).toBe(true)
      expect(typeof results.complianceScore).toBe('number')
      expect(results.complianceScore).toBeGreaterThanOrEqual(0)
      expect(results.complianceScore).toBeLessThanOrEqual(100)
    })

    it('should detect missing RSI values', () => {
      const textWithoutRSI = 'Building envelope design without thermal specifications'
      const results = runComplianceChecks(textWithoutRSI)

      const rsiIssue = results.issues.find((issue) => issue.code === 'NECB-3.2.1')
      expect(rsiIssue).toBeDefined()
      expect(rsiIssue?.findings).toContain('No RSI (thermal resistance) values found in drawings')
    })

    it('should pass when RSI values are present', () => {
      const textWithRSI = 'Wall assembly with RSI 3.52, Roof assembly with RSI 5.46'
      const results = runComplianceChecks(textWithRSI)

      const rsiIssue = results.issues.find((issue) => issue.code === 'NECB-3.2.1')
      // Should not have findings if RSI values are present
      expect(rsiIssue?.findings.length === 0 || rsiIssue === undefined).toBe(true)
    })

    it('should detect missing air barrier specifications', () => {
      const textWithoutAirBarrier = 'Building envelope design'
      const results = runComplianceChecks(textWithoutAirBarrier)

      const airBarrierIssue = results.issues.find((issue) => issue.code === 'NECB-3.2.2')
      expect(airBarrierIssue).toBeDefined()
      expect(airBarrierIssue?.severity).toBe('critical')
      expect(airBarrierIssue?.findings).toContain('No air barrier system specifications found')
    })

    it('should pass when air barrier is specified', () => {
      const textWithAirBarrier = 'Building envelope with continuous air barrier system and vapor barrier'
      const results = runComplianceChecks(textWithAirBarrier)

      const airBarrierIssue = results.issues.find((issue) => issue.code === 'NECB-3.2.2')
      expect(airBarrierIssue?.findings.length === 0 || airBarrierIssue === undefined).toBe(true)
    })

    it('should detect missing HVAC efficiency specifications', () => {
      const textWithoutEfficiency = 'HVAC system design'
      const results = runComplianceChecks(textWithoutEfficiency)

      const hvacIssue = results.issues.find((issue) => issue.code === 'NECB-5.2.1')
      expect(hvacIssue).toBeDefined()
      expect(hvacIssue?.severity).toBe('major')
    })

    it('should pass when HVAC efficiency is specified', () => {
      const textWithEfficiency = 'Heat pump with COP 3.5, Furnace with AFUE 92%'
      const results = runComplianceChecks(textWithEfficiency)

      const hvacIssue = results.issues.find((issue) => issue.code === 'NECB-5.2.1')
      expect(hvacIssue?.findings.length === 0 || hvacIssue === undefined).toBe(true)
    })

    it('should detect missing lighting controls', () => {
      const textWithoutControls = 'Lighting design'
      const results = runComplianceChecks(textWithoutControls)

      const lightingIssue = results.issues.find((issue) => issue.code === 'NECB-4.2.2')
      expect(lightingIssue).toBeDefined()
      expect(lightingIssue?.severity).toBe('critical')
    })

    it('should pass when lighting controls are specified', () => {
      const textWithControls = 'Lighting system with occupancy sensors and daylight controls'
      const results = runComplianceChecks(textWithControls)

      const lightingIssue = results.issues.find((issue) => issue.code === 'NECB-4.2.2')
      expect(lightingIssue?.findings.length === 0 || lightingIssue === undefined).toBe(true)
    })

    it('should have warning severity for renewable energy', () => {
      const textWithoutRenewable = 'Building design without renewable energy'
      const results = runComplianceChecks(textWithoutRenewable)

      const renewableIssue = results.issues.find((issue) => issue.code === 'NECB-8.2')
      expect(renewableIssue).toBeDefined()
      expect(renewableIssue?.severity).toBe('warning')
    })

    it('should pass overall compliance when most checks pass', () => {
      const compliantText = `
        Building envelope with RSI 3.52 walls, RSI 5.46 roof.
        Continuous air barrier system and vapor barrier throughout.
        Windows with U-value 1.6 and SHGC 0.4.
        Heat pump with COP 3.2, Furnace with AFUE 92%.
        Ventilation system with 500 CFM fresh air.
        Heat recovery ventilator with 65% effectiveness.
        Lighting system with occupancy sensors and daylight controls.
        LPD of 9.0 W/m² for office spaces.
        Water heater with EF 0.96.
        Solar photovoltaic panels on roof.
      `
      const results = runComplianceChecks(compliantText)

      expect(results.complianceScore).toBeGreaterThan(80)
      expect(results.overallCompliance).toBe(true)
    })

    it('should fail overall compliance when critical checks fail', () => {
      const nonCompliantText = 'Building design basic specifications'
      const results = runComplianceChecks(nonCompliantText)

      expect(results.complianceScore).toBeLessThan(80)
      expect(results.overallCompliance).toBe(false)
    })
  })

  describe('NECB2020_RULES', () => {
    it('should have at least 10 compliance rules', () => {
      expect(NECB2020_RULES.length).toBeGreaterThanOrEqual(10)
    })

    it('should have rules for all major categories', () => {
      const categories = NECB2020_RULES.map((rule) => rule.category)
      expect(categories).toContain('envelope')
      expect(categories).toContain('hvac')
      expect(categories).toContain('lighting')
    })

    it('should have valid rule structure', () => {
      NECB2020_RULES.forEach((rule) => {
        expect(rule).toHaveProperty('code')
        expect(rule).toHaveProperty('category')
        expect(rule).toHaveProperty('title')
        expect(rule).toHaveProperty('description')
        expect(rule).toHaveProperty('checkFunction')
        expect(typeof rule.checkFunction).toBe('function')
        expect(rule.code).toMatch(/^NECB-/)
      })
    })

    it('should have check functions that return valid results', () => {
      const testText = 'Sample building specification'
      NECB2020_RULES.forEach((rule) => {
        const result = rule.checkFunction(testText)
        expect(result).toHaveProperty('passed')
        expect(result).toHaveProperty('severity')
        expect(result).toHaveProperty('findings')
        expect(result).toHaveProperty('recommendations')
        expect(typeof result.passed).toBe('boolean')
        expect(['critical', 'major', 'minor', 'warning']).toContain(result.severity)
        expect(Array.isArray(result.findings)).toBe(true)
        expect(Array.isArray(result.recommendations)).toBe(true)
      })
    })
  })

  describe('Issue Recommendations', () => {
    it('should provide actionable recommendations for each issue', () => {
      const textWithIssues = 'Basic building design'
      const results = runComplianceChecks(textWithIssues)

      results.issues.forEach((issue) => {
        expect(issue.recommendations.length).toBeGreaterThan(0)
        issue.recommendations.forEach((recommendation) => {
          expect(typeof recommendation).toBe('string')
          expect(recommendation.length).toBeGreaterThan(10)
        })
      })
    })
  })
})
