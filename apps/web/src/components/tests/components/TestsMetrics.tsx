import { Award } from "lucide-react";
import { LearningMetrics, type MetricItem } from "@/components/learning";

export function TestsMetrics({ metrics }: { metrics: MetricItem[] }) {
	return <LearningMetrics metrics={metrics} watermarkIcon={<Award className="size-48" />} />;
}
