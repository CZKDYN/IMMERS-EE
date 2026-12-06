import { lazy } from 'react'
import type { ActivityProps } from './types'

const MeterAsset=lazy(()=>import('./MeterAssetViewer'))
export const Ohmmeter=(props:ActivityProps)=><MeterAsset {...props} kind="ohmmeter"/>
export const Multimeter=(props:ActivityProps)=><MeterAsset {...props} kind="multimeter"/>
export const Scope=lazy(()=>import('./ScopeAssetViewer'))
