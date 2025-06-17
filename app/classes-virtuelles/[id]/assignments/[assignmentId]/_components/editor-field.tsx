"use client";

import { useState } from "react";
import Editor from "@/components/editor";

export default function EditorField() {
  const [value, setValue] = useState("");

  return (
    <>
      <Editor value={value} onChange={setValue} />
      <input type="hidden" name="content" value={value} />
    </>
  );
}