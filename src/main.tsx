import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

const container = document.getElementById('root')
if (!container) throw new Error('缺少 #root 挂载节点')

// 不使用 StrictMode：drei 的 <Html> 在 React 19 严格模式下会重复挂载/卸载
// 内部 root，触发 “synchronously unmount a root” 报错并丢标签。
createRoot(container).render(<App />)
