import React, { useState } from "react";
import {
  bindings,
  buttons,
  codes,
  commands,
  commandList,
  defaults,
  label,
  rebind,
  saveBindings,
  type Bindings,
} from "./bindings";

export function BindingSettings({
  onChange,
}: {
  onChange: (next: Bindings) => void;
}) {
  const [saved, setSaved] = useState(true);
  function update(next: Bindings) {
    setSaved(saveBindings(next));
    onChange(next);
  }
  return (
    <details id="bindings">
      <summary>Đổi nút tay cầm và bàn phím</summary>
      <p>
        Chọn nút mới để áp dụng ngay. Nếu nút đã dùng, hai thao tác sẽ đổi chỗ.
        Các phím menu giữ nguyên.
      </p>
      <div className="bindingGrid">
        <b>Thao tác</b>
        <b>Tay cầm</b>
        <b>Bàn phím</b>
        {commandList.map((k) => (
          <React.Fragment key={k}>
            <span>{commands[k]}</span>
            <select
              aria-label={"Tay cầm · " + commands[k]}
              value={bindings.pad[k]}
              onChange={(e) =>
                update({
                  ...bindings,
                  pad: rebind(bindings.pad, k, Number(e.target.value)),
                })
              }
            >
              {buttons.map((i) => (
                <option key={i} value={i}>
                  {label(i)}
                  {label(i) !== label(i, true) ? " / " + label(i, true) : ""}
                </option>
              ))}
            </select>
            <select
              aria-label={"Bàn phím · " + commands[k]}
              value={bindings.key[k]}
              onChange={(e) =>
                update({
                  ...bindings,
                  key: rebind(bindings.key, k, e.target.value),
                })
              }
            >
              {codes.map((code) => (
                <option key={code} value={code}>
                  {label(code)}
                </option>
              ))}
            </select>
          </React.Fragment>
        ))}
      </div>
      <button type="button" onClick={() => update(defaults)}>
        Khôi phục nút mặc định
      </button>
      <p role="status">
        {saved
          ? "Dùng chung cho cả hai tay cầm."
          : "Trình duyệt chỉ cho phép lưu trong phiên này."}
      </p>
    </details>
  );
}
