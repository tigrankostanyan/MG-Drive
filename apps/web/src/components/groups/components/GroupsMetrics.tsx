import { BookOpen } from "lucide-react";
import { LearningMetrics, type MetricItem } from "@/components/learning";

export function GroupsMetrics({ metrics }: { metrics: MetricItem[] }) {
	return <LearningMetrics metrics={metrics} watermarkIcon={<BookOpen className="size-48" />} />;
}
