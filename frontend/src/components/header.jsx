import React from "react";

export default function Header({ account }) {
  return (
    <header>
      <h2>P2P Lending DApp</h2>
      <p>Connected: {account}</p>
    </header>
  );
}
