import { lazy } from 'react'
import type { ActivityProps } from './types'

const Meter=lazy(()=>import('./MeterViewer'))
export const Ohmmeter=(props:ActivityProps)=><Meter {...props} kind="ohmmeter"/>
export const Multimeter=(props:ActivityProps)=><Meter {...props} kind="multimeter"/>
export const Scope=lazy(()=>import('./ScopeViewer'))
