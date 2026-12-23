"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Ban, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { apiJson } from "@/lib/api";
import { RequireAuth } from "@/components/require-auth";
import { ButtonLink, Card, CardContent, Spinner } from "@/components/ui";
import type { FundingRecord } from "@/lib/types";

export default function FundingResultPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<Spinner />}>
        <FundingResultContent />
      </Suspense>
    </RequireAuth>
  );
}

type ResultKind = "success" | "fail" | "cancel";

function FundingResultContent() {
  const { result } = useParams<{ result: string }>();
  const searchParams = useSearchParams();
  const outcome: ResultKind = result === "success" || result === "cancel" ? result : "fail";

  const tranId = searchParams.get("tran_id") || "";
  const valId = searchParams.get("val_id") || "";
  const gatewayStatus = searchParams.get("status") || "";

  const [verifying, setVerifying] = useState(Boolean(tranId));
  const [funding, setFunding] = useState<FundingRecord | null>(null);
  const [validationFailed, setValidationFailed] = useState(false);

  useEffect(() => {
    if (!tranId) return;

    let active = true;
    apiJson<{ data: FundingRecord }>("/api/funding/validate", {
      method: "POST",
      body: JSON.stringify({
        tranId,
        valId,
        gatewayStatus: gatewayStatus || (outcome === "cancel" ? "CANCELLED" : outcome === "fail" ? "FAILED" : ""),
      }),
    })
      .then((response) => {
        if (active) setFunding(response.data);
      })
      .catch(() => {
        if (active) setValidationFailed(true);
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [tranId, valId, gatewayStatus, outcome]);

  if (verifying) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <Spinner />
        <p className="mt-2 text-sm text-slate-600">Confirming your payment with SSLCommerz…</p>
      </div>
    );
  }

  let config = {
    icon: XCircle,
    title: "Payment failed",
    text: "Your payment could not be completed. No charge should have been made — please try again.",
    tone: "text-red-600",
    bg: "bg-red-50",
  };

  if (outcome === "success") {
    if (funding?.status === "failed") {
      config = {
        icon: XCircle,
        title: "Payment failed",
        text: "SSLCommerz reported that this payment was not completed.",
        tone: "text-red-600",
        bg: "bg-red-50",
      };
    } else if (
      funding?.status === "pending" ||
      validationFailed ||
      (tranId && !funding)
    ) {
      config = {
        icon: Clock3,
        title: "Payment received",
        text: "We are still confirming this contribution with SSLCommerz. It will appear in the funding table once confirmed.",
        tone: "text-amber-600",
        bg: "bg-amber-50",
      };
    } else {
      config = {
        icon: CheckCircle2,
        title: "Payment successful",
        text: "Thank you for your generous contribution to LifeDrop.",
        tone: "text-emerald-600",
        bg: "bg-emerald-50",
      };
    }
  } else if (outcome === "cancel") {
    config = {
      icon: Ban,
      title: "Payment canceled",
      text: "You canceled the payment. No charge was made.",
      tone: "text-slate-600",
      bg: "bg-slate-50",
    };
  }

  const Icon = config.icon;

  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <Card>
        <CardContent className="text-center">
          <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${config.bg} ${config.tone}`}>
            <Icon size={32} />
          </div>
          <h1 className={`text-2xl font-bold tracking-tight ${config.tone}`}>{config.title}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{config.text}</p>
          {funding && funding.status === "success" && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
              Contribution: ৳{funding.amount.toLocaleString("en-US")}
            </p>
          )}
          <div className="mt-6 grid gap-2">
            <ButtonLink href="/funding" className="w-full">
              Back to Funding
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="outline" className="w-full">
              Go to Dashboard
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
