import { lazy } from 'react'
import type { ActivityProps } from './types'
const Viewer=lazy(()=>import('./RenewableViewer'))
const SolarPanelViewer=lazy(()=>import('./SolarPanelAssetViewer'))
export const SolarPanel=(props:ActivityProps)=><SolarPanelViewer {...props}/>
export const SolarCell=(props:ActivityProps)=><Viewer {...props} kind="cell"/>
export const Wind=(props:ActivityProps)=><Viewer {...props} kind="wind"/>
