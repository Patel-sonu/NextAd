/**
 * Detects PostgreSQL foreign-key constraint violations (SQLSTATE 23503),
 * including Drizzle/Payload wrapped errors, and converts them into a safe,
 * admin-friendly 409 Conflict message.
 */
export function getForeignKeyDeleteError(
  error: unknown,
  entityLabel: string,
): { status: number; error: string } | null {
  const err = error as {
    code?: unknown
    message?: unknown
    detail?: unknown
    cause?: { code?: unknown; message?: unknown; detail?: unknown }
  } | null

  const code = String(err?.code ?? err?.cause?.code ?? '')
  const message = String(err?.message ?? '')
  const causeMessage = String(err?.cause?.message ?? '')
  const detail = String(err?.detail ?? err?.cause?.detail ?? '')
  const combined = `${message} ${causeMessage} ${detail}`

  const isFkViolation =
    code === '23503' ||
    /foreign key constraint|violates foreign key|still referenced from table/i.test(
      combined,
    )

  if (!isFkViolation) return null

  const tableMatch = /referenced from table ["']?([a-zA-Z0-9_]+)["']?/i.exec(
    combined,
  )
  const linkedSource = tableMatch?.[1]
    ? ` ("${tableMatch[1]}")`
    : ''

  return {
    status: 409,
    error: `Cannot permanently delete this ${entityLabel} because it is still linked to other records${linkedSource}. Remove or reassign those references first, or keep it in the Deleted tab.`,
  }
}

export function buildDeleteErrorResponse(
  error: unknown,
  entityLabel: string,
): Response {
  const fkError = getForeignKeyDeleteError(error, entityLabel)
  if (fkError) {
    return Response.json(
      { error: fkError.error, code: 'FOREIGN_KEY_CONSTRAINT' },
      { status: fkError.status },
    )
  }

  console.error(`[permanent-delete:${entityLabel}] Failed:`, error)
  return Response.json(
    { error: `Could not permanently delete this ${entityLabel}.` },
    { status: 500 },
  )
}
