// Every plane's radio has a 24-bit address, and blocks of addresses are given out by
// country (by ICAO, the UN's aviation agency). So the address tells us where a plane is
// registered. These are the blocks for the countries most likely to fly near New Zealand.
// Each block is [first address, last address, country], with country names matching the
// client's flags (client/src/data/countries.ts).
export const AIRCRAFT_COUNTRY_BLOCKS: [number, number, string][] = [
  [0x06a000, 0x06afff, 'Qatar'],
  [0x100000, 0x1fffff, 'Russian Federation'],
  [0x380000, 0x3bffff, 'France'],
  [0x3c0000, 0x3fffff, 'Germany'],
  [0x400000, 0x43ffff, 'United Kingdom'],
  [0x480000, 0x487fff, 'Kingdom of the Netherlands'],
  [0x718000, 0x71ffff, 'Republic of Korea'],
  [0x750000, 0x757fff, 'Malaysia'],
  [0x758000, 0x75ffff, 'Philippines'],
  [0x768000, 0x76ffff, 'Singapore'],
  [0x780000, 0x7bffff, 'China'],
  [0x7c0000, 0x7fffff, 'Australia'],
  [0x800000, 0x83ffff, 'India'],
  [0x840000, 0x87ffff, 'Japan'],
  [0x880000, 0x887fff, 'Thailand'],
  [0x888000, 0x88ffff, 'Viet Nam'],
  [0x896000, 0x896fff, 'United Arab Emirates'],
  [0x8a0000, 0x8a7fff, 'Indonesia'],
  [0xa00000, 0xafffff, 'United States'],
  [0xc00000, 0xc3ffff, 'Canada'],
  [0xc80000, 0xc87fff, 'New Zealand'],
  [0xc88000, 0xc88fff, 'Fiji'],
  [0xe80000, 0xe80fff, 'Chile'],
]
