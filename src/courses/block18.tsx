import { lazy } from 'react'
import type { ActivityProps } from './types'
const SolarPanelViewer=lazy(()=>import('./SolarPanelAssetViewer'))
const SolarCellViewer=lazy(()=>import('./SolarCellAssetViewer'))
const WindViewer=lazy(()=>import('./WindAssetViewer'))
export const SolarPanel=(props:ActivityProps)=><SolarPanelViewer {...props}/>
export const SolarCell=(props:ActivityProps)=><SolarCellViewer {...props}/>
export const Wind=(props:ActivityProps)=><WindViewer {...props}/>
