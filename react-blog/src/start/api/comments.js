import client from './client'

export async function createComment(comment, { signal } = {}) {
  const { data } = await client.post('/comments', comment, { signal })
  return data
}
