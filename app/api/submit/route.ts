import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const scriptUrl = process.env.APPS_SCRIPT_URL;
    const token = process.env.API_TOKEN;

    if (!scriptUrl || !token) {
      return NextResponse.json(
        { ok: false, message: "Server configuration is missing." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const sheet = searchParams.get("sheet");
    if (!sheet || !["daily", "risk", "finance"].includes(sheet)) {
      return NextResponse.json(
        { ok: false, message: "Invalid sheet." },
        { status: 400 }
      );
    }

    const url = new URL(scriptUrl);
    url.searchParams.set("token", token);
    url.searchParams.set("action", "list");
    url.searchParams.set("sheet", sheet);

    const response = await fetch(url.toString(), {
      method: "GET",
      cache: "no-store",
      redirect: "follow",
    });

    const resultText = await response.text();
    let result;
    try {
      result = JSON.parse(resultText);
    } catch {
      throw new Error("Apps Script returned an invalid response.");
    }

    if (!response.ok || !result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message || "Unable to load entries." },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const scriptUrl = process.env.APPS_SCRIPT_URL;
    const token = process.env.API_TOKEN;

    if (!scriptUrl || !token) {
      return NextResponse.json(
        { ok: false, message: "Server configuration is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();

    if (!["daily", "risk", "finance"].includes(body.form)) {
      return NextResponse.json(
        { ok: false, message: "Invalid form type." },
        { status: 400 }
      );
    }

    const url = new URL(scriptUrl);
    url.searchParams.set("token", token);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, token }),
      cache: "no-store",
      redirect: "follow",
    });

    const resultText = await response.text();

    let result;
    try {
      result = JSON.parse(resultText);
    } catch {
      throw new Error("Apps Script returned an invalid response.");
    }

    if (!response.ok || !result.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: result.message || "Unable to save the submission.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";

    return NextResponse.json(
      { ok: false, message },
      { status: 500 }
    );
  }
}
