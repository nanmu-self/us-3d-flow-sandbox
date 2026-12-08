import { useGLTF } from '@react-three/drei'

// Draco 解码器放在 public/draco/（three 自带的三份文件），不走 gstatic CDN，
// 内网/离线环境也能加载压缩后的 GLB。必须在任何 useGLTF 调用之前执行一次。
useGLTF.setDecoderPath('/draco/')

export { useGLTF }
