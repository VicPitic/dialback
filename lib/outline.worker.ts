import { parentPort, workerData } from 'node:worker_threads'
import { brandColors, outline } from './outline.ts'

parentPort!.postMessage('css' in workerData ? brandColors(workerData.css) : outline(workerData.html, workerData.base))
