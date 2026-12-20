/** Every API error has the shape `{ error: string }`. */
function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status })
}

export const badRequest = (error: string) => errorResponse(error, 400)
export const unauthorized = () => errorResponse("Unauthorized", 401)
export const forbidden = () => errorResponse("Forbidden", 403)
export const notFound = () => errorResponse("Project not found", 404)
export const conflict = (error: string) => errorResponse(error, 409)
