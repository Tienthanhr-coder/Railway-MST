#ifndef COMPONENTS_H
#define COMPONENTS_H

#include <vector>
using namespace std;

class Components {

private:

    // Nhan thanh phan lien thong cua tung dinh
    vector<int> component;

    // So luong thanh phan lien thong
    int componentCount;

public:

    // 1. Khoi tao cac thanh phan lien thong

    Components(int n) {
        component.resize(n);
        componentCount = n;

        for (int i = 0; i < n; i++) {
            component[i] = i;
        }
    }


    // 2. Lay nhan thanh phan lien thong cua dinh x

    int find(int x) {
        return component[x];
    }


    // 3. Kiem tra chu trinh va hop nhat thanh phan

    bool unite(int u, int v) {

        int componentU = component[u];
        int componentV = component[v];

        // Hai dinh cung thanh phan lien thong
        // Them canh se tao thanh chu trinh

        if (componentU == componentV) {
            return false;
        }

        // Hop nhat thanh phan V vao thanh phan U

        for (int i = 0; i < (int)component.size(); i++) {
            if (component[i] == componentV) {
                component[i] = componentU;
            }
        }

        // Giam so luong thanh phan lien thong

        componentCount--;

        return true;
    }


    // 4. Lay so luong thanh phan lien thong

    int getComponentCount() {
        return componentCount;
    }


    // 5. Lay danh sach cac thanh phan lien thong

    vector<vector<int>> getComponents() {

        int n = component.size();

        vector<vector<int>> groups(n);
        vector<vector<int>> result;

        // Dua cac dinh cung nhan vao cung mot nhom

        for (int i = 0; i < n; i++) {
            groups[component[i]].push_back(i);
        }

        // Chi lay cac nhom khong rong

        for (int i = 0; i < n; i++) {
            if (groups[i].size() != 0) {
                result.push_back(groups[i]);
            }
        }

        return result;
    }
};

#endif
