import boardsData from './boards.json'

export interface BoardRecord {
  product_id: string
  model_name: string
  model_year: number
  family: string
  [key: string]: unknown
}

export interface BoardPathParams {
  id: string
  productId: string
  modelName: string
  modelYear: number
  family: string
}

export function getBoardPaths(): { params: BoardPathParams }[] {
  const seen = new Set<string>()
  const models = (boardsData.models as BoardRecord[]) ?? []
  const paths: { params: BoardPathParams }[] = []
  for (const board of models) {
    const id = board.product_id.toLowerCase()
    if (seen.has(id)) continue
    seen.add(id)
    paths.push({
      params: {
        id,
        productId: board.product_id,
        modelName: board.model_name,
        modelYear: board.model_year,
        family: board.family,
      },
    })
  }
  return paths
}

export default {
  paths: getBoardPaths,
}
