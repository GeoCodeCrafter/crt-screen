# Contributing

Thanks for looking. This is early - the fastest way to help is to try it and
tell me where it lied to you.

## Getting set up

```bash
npm install
npm test
npm run demo
```

## The rules that are not negotiable

1. **Reduced motion removes movement, never the look.** Every animated uniform
   is suppressed under `prefers-reduced-motion: reduce`.
2. **Content survives without WebGL.** No context means plain children, not a
   blank box.
3. **One rAF loop and one GL context per element.**
4. **No runtime dependencies.**

Each of these has tests behind it. If you find yourself editing those tests to
make a change pass, stop and reconsider the change.

## Pull requests

- One change per pull request.
- A bug fix comes with the test that would have caught it.
- Run the checks before pushing; CI runs the same ones.
