import React from 'react';
import { PromptsType } from './utils/index.js';
import { BuildingBlockQuestions } from './BuildingBlock.js';

export default { title: 'Building Blocks/TreeTable' };

export const Default = (): JSX.Element => {
    return <BuildingBlockQuestions type={PromptsType.TreeTable} />;
};

export const ExternalValues = (): JSX.Element => {
    return (
        <BuildingBlockQuestions
            type={PromptsType.TreeTable}
            externalAnswers={{
                buildingBlockData: {
                    buildingBlockType: 'tree-table',
                    id: 'TreeTable',
                    metaPath: {
                        entitySet: 'C_CUSTOMER_OP_SRV.C_CustomerOPType',
                        qualifier: '@com.sap.vocabularies.UI.v1.LineItem#test',
                        bindingContextType: 'absolute'
                    },
                    hierarchyQualifier: 'CustomerHierarchy'
                }
            }}
        />
    );
};

export const WithoutLiveValidation = (): JSX.Element => {
    return <BuildingBlockQuestions type={PromptsType.TreeTable} liveValidation={false} />;
};
