import { createElement, lazy, type ComponentType } from 'react'
import type { ActivityProps } from './types'

export function lazyActivity<Key extends string, Module extends Record<Key, ComponentType<ActivityProps>>>(
  load: () => Promise<Module>,
  name: Key,
) {
  return lazy(async () => {
    const View = (await load())[name]
    return { default: (props: ActivityProps) => createElement(View, props) }
  })
}
