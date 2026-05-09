# CFG Parser Mobile

A mobile app for parsing context-free grammars and checking whether an input string can be derived from the grammar.

## Features

- Enter CFG rules using `->` or `::=`
- Use alternatives with `|`
- Use `epsilon` for the empty string
- Parse character strings like `aabb`
- Parse token strings like `id + id` by separating tokens with spaces
- View whether the string is accepted
- View a parse tree and leftmost derivation
- Save parse attempts in history

## Example

```txt
S -> a S b | epsilon
Input: aabb
```

## Setup

```bash
npm install
npm run dev
```
