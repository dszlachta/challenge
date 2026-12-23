export function shortenAddress(address: string): string {
  if (address.length <= 13) {
    return address;
  }

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}
