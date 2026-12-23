"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiJson } from "@/lib/api";
import { Button, Card, CardContent, Spinner } from "@/components/ui";

export default function FundingResultPage() {
  const { result } = useParams<{ result: string }>();
  const params = useSearchParams();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (result === "success" && params.get("tran_id")) {
      apiJson(`/api/funding/verify?tran_id=${params.get("tran_id")}`)
        .catch(() => {})
        .finally(() => setVerified(true));
    } else {
      setVerified(true);
    }
  }, [result, params]);

  if (!verified) return <Spinner />;

  const config = {
    success: { title: "Payment successful", text: "Thank you for your generous contribution.", color: "text-emerald-600" },
    fail: { title: "Payment failed", text: "Your payment could not be completed. Please try again.", color: "text-red-600" },
    cancel: { title: "Payment canceled", text: "You canceled the payment. No charge was made.", color: "text-slate-600" },
  }[result as "success" | "fail" | "cancel"] || {
    title: "Payment status", text: "Your payment status is unknown.", color: "text-slate-600",
  };

  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <Card>
        <CardContent className="text-center">
          <h1 className={`text-2xl font-bold ${config.color}`}>{config.title}</h1>
          <p className="mt-3 text-slate-600">{config.text}</p>
          <Link href="/funding">
            <Button className="mt-6 w-full">Back to Funding</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
