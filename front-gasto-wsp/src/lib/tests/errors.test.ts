import { AxiosError, AxiosHeaders } from "axios";
import { getErrorMessage } from "../errors";

const apiError = (data: unknown, status = 400) =>
  new AxiosError("error", "ERR", undefined, undefined, {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data,
  });

describe("getErrorMessage", () => {
  it("returns the message sent by the API", () => {
    expect(getErrorMessage(apiError({ message: "Cuenta no encontrada" }), "x")).toBe("Cuenta no encontrada");
  });

  it("joins validation messages without the field path", () => {
    const error = apiError({ message: ["categoryId: Los ingresos y gastos requieren categoría", "amount: Muy alto"] });
    expect(getErrorMessage(error, "x")).toBe("Los ingresos y gastos requieren categoría. Muy alto");
  });

  it("uses the fallback for unknown errors", () => {
    expect(getErrorMessage(new Error("boom"), "Algo salió mal")).toBe("Algo salió mal");
  });

  it("explains when the server cannot be reached", () => {
    expect(getErrorMessage(new AxiosError("Network Error"), "x")).toBe("No se pudo conectar con el servidor");
  });
});
