import * as T from 'three'

export function fabric(map: T.Texture, clock: { value: number }) {
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = clock
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 float wave=sin(uv.x*7.0-wind*2.6+instanceMatrix[3].x);
 transformed.z+=uv.x*wave*.13;
 transformed.y+=uv.x*wave*.041;
 `,
      )
  }
  return material
}
