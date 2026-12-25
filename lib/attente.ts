// @ts-nocheck
let s = null;
let deposer = (e) => {
  s = e;
};
let reprendre = () => {
  let e = s;
  s = null;
  return e;
};
export { deposer };
export { reprendre };
