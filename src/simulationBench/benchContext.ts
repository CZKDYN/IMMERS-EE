import { createContext } from 'react'
import inventory from './inventory.json'
export const benches = new Map(inventory.map(item => [item.id + '-lab', item]))
export const BenchContext = createContext<{spec: typeof inventory[number]; host: HTMLElement; values: number[]; time: number; revision: number} | null>(null)
