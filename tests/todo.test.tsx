// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import App from '../src/App'

const storageKey = 'todo-app.tasks'
const input = () => screen.getByRole('textbox', { name: '新しいタスク' })
const add = () => screen.getByRole<HTMLButtonElement>('button', { name: '＋ 追加' })
const task = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name })
const filter = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

function addTask(title: string) {
  fireEvent.change(input(), { target: { value: title } })
  fireEvent.click(add())
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

test('adds, completes, filters, and deletes tasks, preserving changes on remount', () => {
  const view = render(<App />)
  addTask('  牛乳を買う  ')
  addTask('本を読む')
  expect(screen.getByText('2 件の未完了')).toBeTruthy()
  fireEvent.click(task('牛乳を買う'))
  expect(screen.getByText('1 件の未完了')).toBeTruthy()
  filter('未完了')
  expect(screen.queryByRole('checkbox', { name: '牛乳を買う' })).toBeNull()
  expect(task('本を読む').checked).toBe(false)
  filter('完了済み')
  expect(screen.queryByRole('checkbox', { name: '本を読む' })).toBeNull()
  expect(task('牛乳を買う').checked).toBe(true)

  view.unmount()
  const restored = render(<App />)
  expect(task('牛乳を買う').checked).toBe(true)
  expect(task('本を読む').checked).toBe(false)
  fireEvent.click(task('牛乳を買う'))
  expect(screen.getByText('2 件の未完了')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '牛乳を買うを削除' }))
  restored.unmount()
  render(<App />)
  expect(screen.queryByRole('checkbox', { name: '牛乳を買う' })).toBeNull()
  expect(task('本を読む')).toBeTruthy()
})

test('ignores blank input and leaves malformed storage untouched until an edit', () => {
  localStorage.setItem(storageKey, '{')
  render(<App />)
  fireEvent.change(input(), { target: { value: ' \u3000 ' } })
  expect(add().disabled).toBe(true)
  fireEvent.submit(input().closest('form')!)
  expect(screen.getByText('まだタスクがありません')).toBeTruthy()
  expect(localStorage.getItem(storageKey)).toBe('{')
  addTask('本を読む')
  expect(task('本を読む')).toBeTruthy()
  expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toMatchObject([{ title: '本を読む', completed: false }])
})
