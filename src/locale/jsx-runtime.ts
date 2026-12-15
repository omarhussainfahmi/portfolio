import { jsx as render, jsxs as many } from 'react/jsx-runtime';
import { localize } from './index';
export { Fragment } from 'react/jsx-runtime';
export const jsx: typeof render = (type, props, key) => render(type, localize(props), key);
export const jsxs: typeof many = (type, props, key) => many(type, localize(props), key);
