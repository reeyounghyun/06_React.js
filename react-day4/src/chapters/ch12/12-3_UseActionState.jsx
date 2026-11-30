import { useActionState, useState } from 'react'
import axios from 'axios'

const BASE_URL = 'https://jsonplaceholder.typicode.com'

const initialState = { error: null, message: null, values: { title: '', body: '' } }

export default function UseActionStateExample() {
  const [slow, setSlow] = useState(true)

  async function savePost(prevState, formData) {
    const values = { title: formData.get('title').trim(), body: formData.get('body').trim() }

    if (!values.title || !values.body) {
      return { ...prevState, error: '제목과 내용을 모두 입력하세요', message: null, values }
    }

    try {
      if (slow) await new Promise((resolve) => setTimeout(resolve, 1500))
      const response = await axios.post(`${BASE_URL}/posts`, { ...values, userId: 1 })
      return {
        error: null,
        message: `✅ 저장됨 — 상태 코드 ${response.status}, id ${response.data.id}`,
        values: { title: '', body: '' },
      }
    } catch (err) {
      return { ...prevState, error: `저장에 실패했어요 (${err.message})`, message: null, values }
    }
  }

  const [state, formAction, isPending] = useActionState(savePost, initialState)

  return (
    <div className="stack">
      <label className="row">
        <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
        느린 인터넷 흉내 (1.5초)
      </label>

      <form className="box stack" action={formAction}>
        <input className="input" name="title" placeholder="제목" defaultValue={state.values.title} />
        <textarea className="input" name="body" rows={3} placeholder="내용" defaultValue={state.values.body} />
        <div className="row">
          <button className="btn primary" disabled={isPending}>
            {isPending ? '저장 중…' : '저장'}
          </button>
          <span className="hint">isPending: {String(isPending)}</span>
        </div>
        {state.error && <p className="bad">❌ {state.error}</p>}
        {state.message && <p className="good">{state.message}</p>}
      </form>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>[저장]을 누르면 1.5초 동안 버튼이 "저장 중…"으로 잠긴다 → 여러 번 눌러도 요청은 한 번만</li>
          <li>제목만 쓰고 저장 → 오류 메시지가 나오고, 쓴 제목은 그대로 남아 있다 (values → defaultValue)</li>
          <li>F12 Network 탭 → POST posts (201). JSONPlaceholder는 가짜 서버라 실제로 저장되지는 않는다</li>
        </ul>
      </div>
    </div>
  )
}
