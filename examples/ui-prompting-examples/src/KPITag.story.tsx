import React from 'react';
import { PromptsType } from './utils/index.js';
import { BuildingBlockQuestions } from './BuildingBlock.js';

export default { title: 'Building Blocks/KPITag' };

export const Default = (): JSX.Element => {
    return <BuildingBlockQuestions type={PromptsType.KPITag} />;
};

export const ExternalValues = (): JSX.Element => {
    return (
        <BuildingBlockQuestions
            type={PromptsType.KPITag}
            externalAnswers={{
                buildingBlockData: {
                    buildingBlockType: 'kpi-tag',
                    id: 'MyKpiTag',
                    number: '{TotalPrice}',
                    unit: '{CurrencyCode_code}',
                    status: 'Success'
                }
            }}
        />
    );
};

export const WithoutLiveValidation = (): JSX.Element => {
    return <BuildingBlockQuestions type={PromptsType.KPITag} liveValidation={false} />;
};
