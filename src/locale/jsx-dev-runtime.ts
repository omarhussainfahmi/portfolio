import { jsxDEV as render } from 'react/jsx-dev-runtime';
import { localize } from './index';
export { Fragment } from 'react/jsx-dev-runtime';
export const jsxDEV: typeof render = (type, props, ...rest) =>
  render(type, localize(props), ...rest);
