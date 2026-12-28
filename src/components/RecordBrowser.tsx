import { useEffect, useMemo, useRef } from 'react';
import { IAction, Model, PanelModel, Question, QuestionFilterModel } from 'survey-core';
import { Survey } from 'survey-react-ui';
import 'survey-core/survey-core.min.css';
import '../survey/tailwind-adapter.css';
import { applyClinicFormTheme, registerClinicModel } from '../theme/clinicTheme';
import { demoTools } from '../theme/demoTools';
import { cx } from '../ui/components';

export interface RecordAction {
  id: string;
  /** Visible label. */
  title: string;
  /** Accessible name when it must be longer than the visible label. */
  ariaLabel?: string;
  run: () => void;
}

export interface FilterFieldConfig {
  name: string;
  title?: string;
  showInQuickFilters?: boolean;
}

export interface MatrixRecord {
  id: string;
  cells: Record<string, unknown>;
}

export interface PanelRecord {
  id: string;
  panel: Record<string, unknown>;
}

interface RecordBrowserProps {
  kind: 'matrix' | 'panel';
  records: MatrixRecord[] | PanelRecord[];
  columns?: Array<Record<string, unknown>>;
  /** How read-only matrix cells are displayed. */
  readOnlyMode?: 'readonly' | 'view';
  panelElements?: Array<Record<string, unknown>>;
  templateTitle?: string;
  searchFields?: string[];
  filterFields?: FilterFieldConfig[];
  searchPlaceholder?: string;
  pageSize?: number;
  /** DOM id. Hosts named records-* use the clinic inset. */
  hostId: string;
  className?: string;
  noEntriesText?: string;
  getRowActions?: (id: string) => RecordAction[];
  getPanelActions?: (id: string) => RecordAction[];
}

function sameJson(left: unknown, right: unknown): boolean {
  return JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
}

function applyRecords(question: Question, kind: 'matrix' | 'panel', records: MatrixRecord[] | PanelRecord[]): void {
  if (kind === 'panel') {
    const value = (records as PanelRecord[]).map((record) => record.panel);
    if (!sameJson(question.value, value)) question.value = value;
    return;
  }
  const matrix = question as Question & { rows: unknown };
  const rowIds = (records as MatrixRecord[]).map((record) => record.id);
  const currentIds = (Array.isArray(matrix.rows) ? matrix.rows : []).map((row: unknown) =>
    typeof row === 'string' ? row : (row as { value?: string }).value,
  );
  if (!sameJson(currentIds, rowIds)) matrix.rows = rowIds;
  const value: Record<string, unknown> = {};
  (records as MatrixRecord[]).forEach((record) => {
    value[record.id] = record.cells;
  });
  if (!sameJson(question.value, value)) question.value = value;
}

function buildSchema(props: RecordBrowserProps): object {
  const record =
    props.kind === 'panel'
      ? {
          type: 'paneldynamic',
          name: 'records',
          titleLocation: 'hidden',
          allowAddPanel: false,
          allowRemovePanel: false,
          allowSort: true,
          panelsState: 'collapsed',
          pageSize: props.pageSize,
          templateTitle: props.templateTitle,
          noEntriesText: props.noEntriesText,
          noEntriesReadonlyText: props.noEntriesText,
          templateElements: [{ type: 'text', name: 'id', title: 'Id', visible: false }, ...(props.panelElements ?? [])],
        }
      : {
          type: 'matrixdropdown',
          name: 'records',
          titleLocation: 'hidden',
          cellType: 'text',
          allowSort: true,
          pageSize: props.pageSize,
          ...(props.readOnlyMode ? { readOnlyMode: props.readOnlyMode } : {}),
          columns: props.columns,
        };
  const filter = props.searchFields?.length
    ? [
        {
          type: 'filter',
          name: 'recordFilter',
          titleLocation: 'hidden',
          targetQuestion: 'records',
          showPresets: false,
          showSearchBar: true,
          showQuickFilters: true,
          showAllFiltersButton: true,
          searchFields: props.searchFields,
          searchPlaceholder: props.searchPlaceholder,
          ...(props.filterFields ? { fields: props.filterFields } : {}),
        },
      ]
    : [];
  return {
    showTitle: false,
    showNavigationButtons: 'none',
    pages: [{ name: 'recordsPage', elements: [...filter, record] }],
  };
}

/** Multi-Select Matrix or Dynamic Panel with a Filter. The model is created once so paging and filters survive parent renders. */
export function RecordBrowser({
  kind,
  records,
  columns,
  readOnlyMode,
  panelElements,
  templateTitle,
  searchFields,
  filterFields,
  searchPlaceholder,
  pageSize = 5,
  hostId,
  className,
  noEntriesText,
  getRowActions,
  getPanelActions,
}: RecordBrowserProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rowActionsRef = useRef(getRowActions);
  const panelActionsRef = useRef(getPanelActions);
  rowActionsRef.current = getRowActions;
  panelActionsRef.current = getPanelActions;

  const schemaKey = JSON.stringify({
    kind,
    columns,
    readOnlyMode,
    panelElements,
    templateTitle,
    searchFields,
    filterFields,
    searchPlaceholder,
    pageSize,
    noEntriesText,
  });
  const themeOptions = useMemo(
    () => ({ host: hostId, dynamicPanels: kind === 'panel' }),
    [hostId, kind],
  );

  const survey = useMemo(() => {
    const model = new Model({
      ...buildSchema({
        kind,
        records,
        columns,
        readOnlyMode,
        panelElements,
        templateTitle,
        searchFields,
        filterFields,
        searchPlaceholder,
        pageSize,
        hostId,
        noEntriesText,
      }),
      questionErrorLocation: 'bottom',
      showQuestionNumbers: 'off',
      showCompletePage: false,
      widthMode: 'responsive',
    });
    model.elementIdPrefix = hostId + '-';
    model.focusFirstQuestionAutomatic = false;
    model.showCompleteButton = false;
    applyClinicFormTheme(model, themeOptions);
    const pushActions = (target: IAction[], planned: RecordAction[], invoke: (id: string) => void) => {
      if (planned.some((item) => target.some((existing) => existing.id === item.id))) return;
      planned.forEach((item) => {
        target.push({
          id: item.id,
          title: item.title,
          ariaLabel: item.ariaLabel,
          location: 'end',
          showTitle: true,
          disableShrink: true,
          disableHide: true,
          action: () => invoke(item.id),
        });
      });
    };
    model.onGetMatrixRowActions.add((_, options) => {
      if (options.question.name !== 'records') return;
      const rowName = options.row.rowName;
      const planned = rowActionsRef.current?.(rowName) ?? [];
      pushActions(options.actions, planned, (id) => {
        rowActionsRef.current?.(rowName)?.find((item) => item.id === id)?.run();
      });
    });
    model.onGetPanelFooterActions.add((_, options) => {
      if (options.question?.name !== 'records') return;
      const panel = options.panel as PanelModel;
      const recordId = String(panel.getQuestionByName('id')?.value ?? '');
      const planned = panelActionsRef.current?.(recordId) ?? [];
      pushActions(options.actions, planned, (id) => {
        panelActionsRef.current?.(recordId)?.find((item) => item.id === id)?.run();
      });
    });
    const filter = model.getQuestionByName('recordFilter') as QuestionFilterModel | null;
    if (filter && filterFields) {
      // The Filter control only searches its own fields. Let searchFields also name target fields
      // left out of filterFields, so a search-only field stays out of the All Filters dialog.
      const searchOnly = (searchFields ?? []).filter((name) => !filterFields.some((field) => field.name === name));
      if (searchOnly.length) {
        const getSearchFields = filter.getSearchFields.bind(filter);
        filter.getSearchFields = () => [
          ...getSearchFields(),
          ...searchOnly.map((name) => filter.findTargetFilterField(name)).filter(Boolean),
        ];
      }
    }
    const question = model.getQuestionByName('records');
    if (question) {
      // Leaving panels stay in the DOM until a height animation ends. Headless runs never finish it,
      // so a filter shows the new rows and the previous ones together.
      question.blockAnimations();
      applyRecords(question, kind, records);
    }
    return model;
    // The schema key is the schema. Records are applied again in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schemaKey]);

  useEffect(() => registerClinicModel(survey, themeOptions), [survey, themeOptions]);

  useEffect(() => {
    const question = survey.getQuestionByName('records');
    if (question) applyRecords(question, kind, records);
  }, [survey, kind, records]);

  useEffect(() => {
    if (hostRef.current) demoTools.mark(hostRef.current);
  }, []);

  return (
    <div
      id={hostId}
      ref={hostRef}
      className={cx('native-survey', kind === 'matrix' ? 'record-matrix' : 'record-panels', className)}
    >
      <Survey model={survey} />
    </div>
  );
}
