import React, { useEffect, useId, useMemo, useRef } from 'react';
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import 'survey-core/survey-core.min.css';
import '../../survey/tailwind-adapter.css';
import { applyClinicFormTheme, registerClinicModel } from '../../theme/clinicTheme';
import { demoTools } from '../../theme/demoTools';

const MATRIX_NAME = 'details';

/** Label and value pairs rendered as a transposed, read-only Dynamic Matrix in view mode. */
export const DetailsList: React.FC<{ items: [string, string | undefined][] }> = ({ items }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const hostId = 'details-' + useId().replace(/[^\w-]/g, '');
  const labelsKey = JSON.stringify(items.map(([label]) => label));
  const valuesKey = JSON.stringify(
    Object.fromEntries(items.map(([, value], index) => [`field${index}`, value || 'Not recorded'])),
  );
  const themeOptions = useMemo(() => ({ host: hostId }), [hostId]);

  const survey = useMemo(() => {
    const labels: string[] = JSON.parse(labelsKey);
    const model = new Model({
      showTitle: false,
      showNavigationButtons: false,
      showCompletePage: false,
      widthMode: 'responsive',
      readOnly: true,
      readOnlyMode: 'view',
      pages: [
        {
          name: 'detailsPage',
          elements: [
            {
              type: 'matrixdynamic',
              name: MATRIX_NAME,
              titleLocation: 'hidden',
              cellType: 'text',
              transposeData: true,
              // The list layout would drop the transposition on narrow screens.
              displayMode: 'table',
              allowAddRows: false,
              allowRemoveRows: false,
              rowCount: 1,
              columns: labels.map((title, index) => ({ name: `field${index}`, title })),
            },
          ],
        },
      ],
    });
    model.elementIdPrefix = hostId + '-';
    model.autoFocusFirstQuestion = false;
    applyClinicFormTheme(model, themeOptions);
    model.getQuestionByName(MATRIX_NAME).value = [JSON.parse(valuesKey)];
    return model;
    // Later values are applied in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostId, labelsKey, themeOptions]);

  useEffect(() => registerClinicModel(survey, themeOptions), [survey, themeOptions]);

  useEffect(() => {
    const matrix = survey.getQuestionByName(MATRIX_NAME);
    const next = [JSON.parse(valuesKey)];
    if (JSON.stringify(matrix.value) !== JSON.stringify(next)) matrix.value = next;
  }, [survey, valuesKey]);

  useEffect(() => {
    if (hostRef.current) demoTools.mark(hostRef.current);
  }, []);

  return (
    <div id={hostId} ref={hostRef} className="native-survey details-matrix">
      <Survey model={survey} />
    </div>
  );
};
