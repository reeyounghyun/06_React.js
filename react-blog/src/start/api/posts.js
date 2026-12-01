import client from './client'

export async function getPosts({ signal } = {}) {
  const { data } = await client.get('/posts', { signal })
  return data
}

export async function getPost(id, { signal } = {}) {
  const { data } = await client.get(`/posts/${id}`, { signal })
  return data
}

export async function getPostComments(id, { signal } = {}) {
  const { data } = await client.get(`/posts/${id}/comments`, { signal })
  return data
}

export async function createPost(post, { signal } = {}) {
  const { data } = await client.post('/posts', post, { signal })
  return data
}

export async function updatePost(id, post, { signal } = {}) {
  const { data } = await client.put(`/posts/${id}`, post, { signal })
  return data
}

export async function deletePost(id, { signal } = {}) {
  await client.delete(`/posts/${id}`, { signal })
}
