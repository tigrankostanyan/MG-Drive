import { Database, Download, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import {
	type DbTable,
	exportDatabase,
	importDatabase,
	listDatabaseTables,
} from "@/lib/api/admin-db";
import { validateSqlDumpFile } from "@/lib/file-validation";
import { notify } from "@/lib/notify";
import { DatabaseTablesList, formatBytes } from "./DatabaseTablesList";

const ACCEPTED_DUMP_TYPES = ".sql,application/sql,text/plain";
const MAX_DUMP_SIZE_MB = 10;

export function DatabaseSection() {
	const { confirm } = useConfirm();
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [isExporting, setIsExporting] = useState(false);
	const [isImporting, setIsImporting] = useState(false);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);

	const [tables, setTables] = useState<DbTable[] | null>(null);
	const [tablesError, setTablesError] = useState<string | null>(null);
	const [isLoadingTables, setIsLoadingTables] = useState(false);
	const [targetTable, setTargetTable] = useState<string | null>(null);

	const loadTables = useCallback(async () => {
		setIsLoadingTables(true);
		setTablesError(null);
		try {
			setTables(await listDatabaseTables());
		} catch (err) {
			setTablesError(err instanceof Error ? err.message : "Չհաջողվեց բեռնել աղյուսակները։");
		} finally {
			setIsLoadingTables(false);
		}
	}, []);

	useEffect(() => {
		void loadTables();
	}, [loadTables]);

	const handleExport = async () => {
		if (isExporting) return;
		setIsExporting(true);
		const toastId = notify.loading("Տվյալների բազան արտահանվում է...");
		try {
			await exportDatabase();
			notify.success("Արտահանումը պատրաստ է", "Ֆայլը ներբեռնվեց։", toastId);
		} catch (err) {
			notify.error("Արտահանումը ձախողվեց", err instanceof Error ? err.message : undefined, toastId);
		} finally {
			setIsExporting(false);
		}
	};

	const handleExportTable = async (table: string) => {
		if (isExporting) return;
		setIsExporting(true);
		const toastId = notify.loading(`«${table}» աղյուսակը արտահանվում է...`);
		try {
			await exportDatabase(table);
			notify.success("Արտահանումը պատրաստ է", "Ֆայլը ներբեռնվեց։", toastId);
		} catch (err) {
			notify.error("Արտահանումը ձախողվեց", err instanceof Error ? err.message : undefined, toastId);
		} finally {
			setIsExporting(false);
		}
	};

	const handlePickImportFile = (table: string | null) => {
		setTargetTable(table);
		if (fileInputRef.current) fileInputRef.current.value = "";
		fileInputRef.current?.click();
	};

	const handleSelectFile = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0] ?? null;
		if (file) {
			const validation = validateSqlDumpFile(file, MAX_DUMP_SIZE_MB);
			if (!validation.ok) {
				notify.error("Անվավեր ֆայլ", validation.error);
				if (fileInputRef.current) fileInputRef.current.value = "";
				setTargetTable(null);
				return;
			}
		}
		setSelectedFile(file);
	};

	const handleImport = async () => {
		if (!selectedFile || isImporting) return;
		const isTable = targetTable !== null;
		const ok = await confirm({
			title: isTable ? `Ներմուծե՞լ «${targetTable}» աղյուսակը` : "Ներմուծե՞լ տվյալների բազան",
			description: isTable
				? `Ֆայլը կկիրառվի «${targetTable}» աղյուսակի վրա՝ տրանզակցիայի մեջ։ Համոզվեք, որ ունեք արդի արտահանում։`
				: "Ներմուծումը կարող է վերագրել կամ փոխարինել ընթացիկ տվյալները։ Շարունակելուց առաջ համոզվեք, որ ունեք արդի արտահանում։",
			confirmText: "Այո, ներմուծել",
			cancelText: "Չեղարկել",
			type: "danger",
		});
		if (!ok) return;

		setIsImporting(true);
		const toastId = notify.loading("Ներմուծվում է...");
		try {
			const result = await importDatabase(selectedFile, targetTable ?? undefined);
			notify.success(
				"Ներմուծումը հաջողվեց",
				result.table
					? `Աղյուսակ՝ ${result.table}, ${formatBytes(result.bytes)}։`
					: `Բազա՝ ${result.database}, ${formatBytes(result.bytes)}։`,
				toastId,
			);
			setSelectedFile(null);
			setTargetTable(null);
			if (fileInputRef.current) fileInputRef.current.value = "";
			await loadTables();
		} catch (err) {
			notify.error("Ներմուծումը ձախողվեց", err instanceof Error ? err.message : undefined, toastId);
		} finally {
			setIsImporting(false);
		}
	};

	return (
		<AdminCard
			icon={Database}
			iconClassName="bg-gradient-to-br from-indigo-500 to-violet-600"
			stripClassName="bg-gradient-to-r from-indigo-500 to-violet-600 opacity-5"
			title="Տվյալների բազա"
			description="Արտահանեք ամբողջ բազան կամ առանձին աղյուսակները, և ներմուծեք նախկինում պահված պահուստային պատճենը (.sql)։"
		>
			<input
				ref={fileInputRef}
				type="file"
				accept={ACCEPTED_DUMP_TYPES}
				onChange={handleSelectFile}
				className="hidden"
			/>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 p-5 dark:border-slate-800">
					<div>
						<h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
							Ամբողջական արտահանում (Export)
						</h3>
						<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
							Ներբեռնում է ամբողջ տվյալների բազայի պահուստային պատճենը (.sql), որը կարող եք
							վերականգնել այլ միջավայրում։
						</p>
					</div>
					<Button
						onClick={handleExport}
						isLoading={isExporting}
						disabled={isExporting}
						className="self-start"
					>
						{!isExporting && <Download className="size-4" />}
						Ներբեռնել բազան
					</Button>
				</div>

				<div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 p-5 dark:border-slate-800">
					<div>
						<h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
							Ամբողջական ներմուծում (Import)
						</h3>
						<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
							Վերբեռնեք .sql ֆայլը (առավելագույնը 10 ՄԲ)՝ ամբողջ բազան վերականգնելու համար։
						</p>
					</div>
					<Button
						variant="danger"
						onClick={() => handlePickImportFile(null)}
						disabled={isImporting}
						className="self-start"
					>
						<Upload className="size-4" />
						Ընտրել SQL ֆայլը
					</Button>
				</div>
			</div>

			<DatabaseTablesList
				tables={tables}
				tablesError={tablesError}
				isLoadingTables={isLoadingTables}
				isExporting={isExporting}
				isImporting={isImporting}
				selectedFile={selectedFile}
				targetTable={targetTable}
				onRefresh={() => void loadTables()}
				onExportTable={(name) => void handleExportTable(name)}
				onPickImportFile={handlePickImportFile}
				onConfirmImport={() => void handleImport()}
				onCancelImport={() => {
					setSelectedFile(null);
					setTargetTable(null);
					if (fileInputRef.current) fileInputRef.current.value = "";
				}}
			/>

			<p className="mt-6 text-xs text-amber-600 dark:text-amber-500">
				Զգուշացում․ Ներմուծումը կատարվում է ուղղակիորեն ընթացիկ բազայի վրա։ Խորհուրդ է տրվում նախ
				արտահանել պահուստային պատճենը։
			</p>
		</AdminCard>
	);
}
