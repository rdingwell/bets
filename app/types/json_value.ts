/** JSON-serializable value (Inertia page props / JSON columns). */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }
