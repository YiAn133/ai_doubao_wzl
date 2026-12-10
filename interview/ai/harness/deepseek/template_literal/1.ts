type GetId<T> = T extends () => infer R ? R : never


