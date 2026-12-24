# Approach

## Product feedback

Overall the docs and SDK were enjoyable.
I think https://docs.zama.org/protocol/sdk/api-references/react/useconfidentialbalance should explicitly mention `useHasPermit` guard just like the guide does: https://docs.zama.org/protocol/sdk/guides/check-balances#id-2.-understand-the-first-time-wallet-signature.

Another thing is that https://docs.zama.org/protocol/sdk/api-references/react/useconfidentialbalance uses WAGMI's `useAccount`, which is deprecated now (in favor of `useConnection`).

`pnpm` reports 2 packages as deprecated:

```bash
pnpm add @zama-fhe/sdk@latest @zama-fhe/react-sdk@latest
Already up to date

✓ Lockfile passes supply-chain policies
✗ 2 packages are deprecated: @safe-global/safe-gateway-typescript-sdk@3.23.1 and axios-retry@4.5.0 (see "pnpm audit deprecations")
✗ 5 peer dependencies have issues: @x402/core, @x402/evm, @x402/extensions and 2 more (see "pnpm peers check")
```

## AI assistance

I used an agent (Grok) to:
1. Setup the repo and copy your linter and formatting settings
2. Build ether.fi-like UI
3. Fix typos in my comments and make sure every place that uses Zama SDK is marked with `// Zama:` comment.

I integrated SDK on my own to learn, however since it's very easy it was just couple of lines.

I decided not to use state management library like mobx for the sake of simplicity. I find it easier to scan over a bunch of hooks than to context switch into state store.

Simplicity was my priority for the code. Making the app look like ether.fi made it a bit more complex, but it should resonate with the target audience.
