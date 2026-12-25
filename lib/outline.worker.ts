import { parentPort, workerData } from 'node:worker_threads'
import { outline } from './outline.ts'

parentPort!.postMessage(outline(workerData.html, workerData.base))
