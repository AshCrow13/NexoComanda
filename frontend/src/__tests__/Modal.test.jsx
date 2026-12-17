import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Modal from "../components/ui/Modal";

function ControlledModalHarness() {
  const [open, setOpen] = useState(true);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");

  return (
    <Modal isOpen={open} onClose={() => setOpen(false)} title="Formulario de prueba">
      <form>
        <input
          aria-label="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input
          aria-label="Correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
      </form>
    </Modal>
  );
}

describe("Modal", () => {
  it("enfoca el primer campo del contenido y mantiene el foco al escribir en campos controlados", () => {
    render(<ControlledModalHarness />);

    const nombreInput = screen.getByLabelText("Nombre");
    const correoInput = screen.getByLabelText("Correo");
    expect(document.activeElement).toBe(nombreInput);

    correoInput.focus();
    expect(document.activeElement).toBe(correoInput);

    fireEvent.change(correoInput, { target: { value: "a" } });
    expect(document.activeElement).toBe(correoInput);

    fireEvent.change(correoInput, { target: { value: "ab" } });
    expect(document.activeElement).toBe(correoInput);
    expect(correoInput).toHaveValue("ab");
  });
});
