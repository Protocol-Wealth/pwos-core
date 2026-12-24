# Third-Party Licenses

The packages in this repository bundle no third-party code. They declare one
third-party runtime dependency, which your package manager installs
separately. Its copyright notice and license text follow.

To list the production dependencies and their licenses yourself, run
`pnpm licenses list --prod` after `pnpm install`. `pnpm licenses:check` fails
if one of them is outside the allow-list in `scripts/check-licenses.mjs`.

If you find an omission or error, please open an issue.

---

## Zod

- Source: https://github.com/colinhacks/zod
- License: MIT
- Used by: `@protocolwealthos/shared`, `@protocolwealthos/disclosure-card`,
  `@protocolwealthos/onchain-accounting-contract`

```
MIT License

Copyright (c) 2025 Colin McDonnell

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## Reporting License Issues

If you believe this project infringes any third-party license or intellectual
property right, please open an issue at
https://github.com/Protocol-Wealth/pwos-core/issues or email
legal@protocolwealthllc.com.
