import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Chamar script Python
    const resultado = await executarPython(body);

    return NextResponse.json({
      success: true,
      data: resultado,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Erro no cálculo",
      },
      { status: 500 }
    );
  }
}

function executarPython(dados: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn("python", [
      path.join(process.cwd(), "calc.py"),
    ]);

    let output = "";
    let error = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      error += data.toString();
    });

    pythonProcess.stdin.write(JSON.stringify(dados));
    pythonProcess.stdin.end();

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python error: ${error}`));
      } else {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          reject(new Error(`Parse error: ${error}`));
        }
      }
    });

    setTimeout(() => {
      pythonProcess.kill();
      reject(new Error("Timeout"));
    }, 10000);
  });
}
