export function isEcmaLike(name: string) {
  return /\.(c|m)?(js|ts)x?$/.test(name);
}
