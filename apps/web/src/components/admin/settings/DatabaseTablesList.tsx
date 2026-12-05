import { Download, Loader2, RefreshCw, Table2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DbTable } from "@/lib/api/admin-db";

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatRows(rows: number): string {
	return rows.toLocaleString("hy-AM");
}

interface DatabaseTablesListProps {
	tables: DbTable[] | null;
	tablesError: string | null;
	isLoadingTables: boolean;
	isExporting: boolean;
	isImporting: boolean;
	selectedFile: File | null;
	targetTable: string | null;
	onRefresh: () => void;
	onExportTable: (table: string) => void;
	onPickImportFile: (table: string) => void;
	onConfirmImport: () => void;
	onCancelImport: () => void;
}

export function DatabaseTablesList({
	tables,
	tablesError,
	isLoadingTables,
	isExporting,
	isImporting,
	selectedFile,
	targetTable,
	onRefresh,
	onExportTable,
	onPickImportFile,
	onConfirmImport,
	onCancelImport,
}: DatabaseTablesListProps) {
	return (
		<div className="mt-8 border-t border-slate-200/80 pt-6 dark:border-slate-800">
			<div className="flex items-center justify-between gap-4">
				<div>
					<h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Աղյուսակներ</h3>
					<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
						Արտահանեք կամ ներմուծեք առանձին աղյուսակ՝ առանց ամբողջ բազային դիպչելու։
					</p>
				</div>
				<Button variant="ghost" onClick={onRefresh} disabled={isLoadingTables} className="shrink-0">
					{isLoadingTables ? (
						<Loader2 className="size-4 animate-spin" />
					) : (
						<RefreshCw className="size-4" />
					)}
					Թարմացնել
				</Button>
			</div>

			{selectedFile && (
				<div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-100 px-4 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
					<span>
						Ընտրված է՝ <span className="font-bold">{selectedFile.name}</span> (
						{formatBytes(selectedFile.size)}) {targetTable ? `→ «${targetTable}»` : "→ ամբողջ բազա"}
						։
					</span>
					<Button
						variant="danger"
						size="sm"
						onClick={onConfirmImport}
						isLoading={isImporting}
						disabled={isImporting}
					>
						{!isImporting && <Upload className="size-3.5" />}
						Հաստատել ներմուծումը
					</Button>
					<button
						type="button"
						onClick={onCancelImport}
						className="font-bold text-rose-600 underline dark:text-rose-400"
					>
						Չեղարկել
					</button>
				</div>
			)}

			{isLoadingTables && !tables && (
				<p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Բեռնվում է...</p>
			)}

			{tablesError && (
				<p className="mt-4 text-xs text-rose-600 dark:text-rose-400">
					{tablesError}{" "}
					<button type="button" onClick={onRefresh} className="font-bold underline">
						Կրկին փորձել
					</button>
				</p>
			)}

			{tables && tables.length === 0 && (
				<p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Աղյուսակներ չկան։</p>
			)}

			{tables && tables.length > 0 && (
				<div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800">
					<table className="w-full text-left text-xs">
						<thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
							<tr>
								<th className="px-4 py-2 font-bold">Աղյուսակ</th>
								<th className="px-4 py-2 text-right font-bold">Տողեր</th>
								<th className="px-4 py-2 text-right font-bold">Չափ</th>
								<th className="px-4 py-2 text-right font-bold">Գործողություն</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
							{tables.map((table) => (
								<tr key={table.name}>
									<td className="px-4 py-2 font-mono text-slate-700 dark:text-slate-200">
										<Table2 className="mr-2 inline size-3.5 opacity-60" />
										{table.name}
									</td>
									<td className="px-4 py-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
										{formatRows(table.rows)}
									</td>
									<td className="px-4 py-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
										{table.sizeKb} KB
									</td>
									<td className="px-4 py-2">
										<div className="flex justify-end gap-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() => onExportTable(table.name)}
												disabled={isExporting}
											>
												<Download className="size-3.5" />
												Export
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={() => onPickImportFile(table.name)}
												disabled={isImporting}
											>
												<Upload className="size-3.5" />
												Import
											</Button>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}
