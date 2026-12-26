"""Byte-oriented Huffman coding, with an explicit frequency header."""
import argparse
import collections
import heapq
import struct
from pathlib import Path


def tree(frequencies):
    queue = [(count, i, symbol) for i, (symbol, count) in enumerate(sorted(frequencies.items()))]
    heapq.heapify(queue)
    serial = len(queue)
    while len(queue) > 1:
        a, _, left = heapq.heappop(queue)
        b, _, right = heapq.heappop(queue)
        heapq.heappush(queue, (a+b, serial, (left, right)))
        serial += 1
    return queue[0][2] if queue else None


def codes(node, prefix='', result=None):
    if result is None:
        result = {}
    if isinstance(node, int):
        result[node] = prefix or '0'
    elif node is not None:
        codes(node[0], prefix+'0', result)
        codes(node[1], prefix+'1', result)
    return result


def compress(data):
    frequencies = collections.Counter(data)
    table = codes(tree(frequencies))
    output = bytearray(struct.pack('>IH', len(data), len(frequencies)))
    for symbol, count in sorted(frequencies.items()):
        output.extend(struct.pack('>BI', symbol, count))
    value = bits = 0
    for symbol in data:
        for bit in table[symbol]:
            value = (value << 1) | int(bit)
            bits += 1
            if bits == 8:
                output.append(value)
                value = bits = 0
    if bits:
        output.append(value << (8-bits))
    return bytes(output)


def decompress(data):
    if len(data) < 6:
        raise ValueError('Missing header')
    size, count = struct.unpack_from('>IH', data)
    if count > 256 or len(data) < 6+5*count or size > 64*1024*1024:
        raise ValueError('Invalid header or output larger than 64 MiB')
    frequencies = {}
    for i in range(count):
        symbol, amount = struct.unpack_from('>BI', data, 6+i*5)
        if not amount or symbol in frequencies:
            raise ValueError('Invalid frequency table')
        frequencies[symbol] = amount
    if sum(frequencies.values()) != size:
        raise ValueError('Frequency totals disagree')
    root = tree(frequencies)
    if root is None:
        return b''
    payload = data[6+5*count:]
    if isinstance(root, int):
        if len(payload)*8 < size:
            raise ValueError('Truncated payload')
        return bytes([root])*size
    output = bytearray()
    node = root
    for byte in payload:
        for bit in range(7, -1, -1):
            node = node[(byte >> bit) & 1]
            if isinstance(node, int):
                output.append(node)
                node = root
                if len(output) == size:
                    if collections.Counter(output) != frequencies:
                        raise ValueError('Decoded frequencies disagree')
                    return bytes(output)
    raise ValueError('Truncated payload')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['encode', 'decode', 'test'])
    parser.add_argument('input', nargs='?')
    parser.add_argument('output', nargs='?')
    a = parser.parse_args()
    if a.mode == 'test':
        for data in (b'', b'a'*100, bytes(range(256)), 'Hello — sift'.encode(), b'ABRACADABRA'*100):
            assert decompress(compress(data)) == data
        print('Huffman round trips passed')
    else:
        if not a.input or not a.output:
            parser.error('input and output are required')
        data = Path(a.input).read_bytes()
        result = compress(data) if a.mode == 'encode' else decompress(data)
        Path(a.output).write_bytes(result)
        print(f'{len(data)} -> {len(result)} bytes')
