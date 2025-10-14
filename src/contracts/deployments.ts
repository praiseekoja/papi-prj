import { ContractDeployment, passetHub } from 'typink';
import flipper from './artifacts/flipper/flipper.json';
import gover from './artifacts/gover/gover.json';

export enum ContractId {
  FLIPPER = 'flipper',
  GOVER = 'gover',
}

export const deployments: ContractDeployment[] = [
  {
    id: ContractId.FLIPPER,
    metadata: flipper,
    network: passetHub.id,
    address: '0xad70e3fa83a3d8340e87226c54f1ac6171cd0d85',
  },
  {
    id: ContractId.GOVER,
    metadata: gover,
    network: passetHub.id,
    address: '', // TODO: Add your deployed governance contract address here
  },
];
