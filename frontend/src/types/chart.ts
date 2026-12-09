export interface ChartInput {
  chartId?: string
  name: string
  birthPlace: string
  solSign: string
  lunaSign: string
  ascSign: string
  elements: {
    sol: string
    luna: string
    asc: string
  }
}
