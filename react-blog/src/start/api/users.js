import client from './client'

export async function getUsers({ signal } = {}) {
  const { data } = await client.get('/users', { signal })
  return data
}

export async function getUserByUsername(username, { signal } = {}) {
  const { data } = await client.get('/users', { params: { username }, signal })
  return data[0] ?? null
}

export async function getUser(id, { signal } = {}) {
  const { data } = await client.get(`/users/${id}`, { signal })
  return data
}

export async function getUserPosts(id, { signal } = {}) {
  const { data } = await client.get(`/users/${id}/posts`, { signal })
  return data
}
